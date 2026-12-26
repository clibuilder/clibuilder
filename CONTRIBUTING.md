# Contributing

## Setup

Node and pnpm are pinned in `mise.toml` and managed by [mise](https://mise.jdx.dev):

```sh
mise install  # node 24 + pnpm 12 at the pinned versions
pnpm install
pnpm verify   # biome check + build + coverage + depcheck + size, then the test-apps
```

CI does not read `mise.toml`: it takes node from `.node-version` and pnpm from
`packageManager` in `package.json`. Keep the three in step, and the `node-version`
that `deploy-pages.yml` and `pr-preview.yml` pass to the shared Pages workflows.

## Poking at a real CLI

To try a change by hand, run the dummy CLI in [`test-apps`](./test-apps):

```sh
pnpm cli --help                    # test-apps/test-cli-esm
pnpm cli echo hi
pnpm cli plugins list --format json
```

`pnpm cli:esm` is the same command under its old name.

Both scripts build `clibuilder` first (a warm `turbo` cache makes that ~0.1s),
so the workspace symlink always resolves to fresh output.

Arguments pass straight through — `pnpm` does not swallow `--help`, and no `--`
separator is needed. The build's own output goes to `stderr`, so the CLI's
`stdout` stays clean for piping; add `-s` to drop the `pnpm` banner too:

```sh
pnpm -s cli plugins list --format json | jq .plugins
```

The test-apps are also tested: `test-cli-esm` runs its real bin in a child process
(`bin.test.mjs`, with `node --test`), and `ts-app` type checks against the built
`clibuilder` types (`tsc`). `pnpm verify:apps` runs them, and `pnpm verify` runs
it last.

## `clibuilder` dev dependencies

The `clibuilder` package adds the test plugins as its `devDependencies`.
For example:

```js
{
  "devDependencies": {
    "esm-plugin": "workspace:*"
  }
}
```

This looks weird because `clibuilder` is not using those plugins even during tests.

They are used in the `test-clis` and `test-apps`.

The problem is that since `clibuilder` is a workspace package,
`pnpm` uses a symlink to reference it.
And that seems to cause issue when resolving the plugins.

My guess is that this issue only occurs in this repo.
It should be working in both actual CLI app repos and its consumer repos.

Will see if I can test that before release.
