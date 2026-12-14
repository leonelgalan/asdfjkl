# asdfjkl

[![Node CI](https://github.com/leonelgalan/asdfjkl/actions/workflows/nodejs.yml/badge.svg)](https://github.com/leonelgalan/asdfjkl/actions/workflows/nodejs.yml)
[![npm Version](https://badge.fury.io/js/asdfjkl.svg)](https://www.npmjs.com/package/asdfjkl)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

Determines if text contains gibberish. Based on Rob Renaud's [Gibberish-Detector](https://github.com/rrenaud/Gibberish-Detector) (Python), inspired by the [PHP](https://github.com/buggedcom/Gibberish-Detector-PHP) and [Ruby](https://github.com/mchitten/gibberish_detector) ports.

## Installation

```bash
npm install asdfjkl
# or
pnpm add asdfjkl
```

## Usage

### Library

```js
import asdfjkl from 'asdfjkl'

asdfjkl('asdfjkl')
// true
asdfjkl('Hello World!')
// false
```

### CLI

```bash
npx asdfjkl --try "asdfjkl"
# Result for "asdfjkl": true

npx asdfjkl --try "Hello World!"
# Result for "Hello World!": false
```

## How it works

The built-in model is trained from an English text corpus (`data/big.txt`, including _The Adventures of Sherlock Holmes_ and other Project Gutenberg texts) via `pnpm run compile` (which runs `./lib/cli.js --train` from a repository checkout). The resulting model stores the probability of transitioning from each character to the next, which is used to determine whether the tested text has natural character transitions. A deeper explanation can be found in the original [Gibberish-Detector README](https://github.com/rrenaud/Gibberish-Detector#how-it-works).

## Development

### Prerequisites

- [mise](https://mise.jdx.dev) (recommended — reads `mise.toml` to install the project's Node.js and pnpm versions)
- Or Node.js 22+ and pnpm 10+ installed directly

### Quick start (fresh clone)

```bash
git clone https://github.com/leonelgalan/asdfjkl.git
cd asdfjkl
./scripts/setup
```

`./scripts/setup` trusts and installs `mise.toml` tools (when `mise` is available), runs `pnpm install --frozen-lockfile`, compiles `src/` into `lib/`, and trains `lib/model.json`.

### Common commands

```bash
pnpm test            # Lint (Biome), compile + train model, and run Mocha tests
pnpm run lint        # Run Biome checks (lint + format + import sorting)
pnpm run format      # Auto-fix formatting and safe Biome checks
pnpm run compile     # Transpile src/ -> lib/ and retrain lib/model.json
./lib/cli.js -t "asdfjkl"  # Test the built CLI locally
```

If you use `mise`, you can also run `mise run setup`.

## Working with Git Worktrees

Fresh worktrees do not carry gitignored build artifacts (`node_modules/` and `lib/`, including the trained `lib/model.json`), so each new worktree needs a quick bootstrap before running tests or the CLI. Because this repo uses `pnpm`, dependencies are hard-linked from pnpm's global store, making per-worktree installs fast and lightweight on disk.

### Any Git worktree

```bash
git worktree add ../asdfjkl-my-feature -b my-feature
cd ../asdfjkl-my-feature
./scripts/setup
```

Any worktree manager or agent harness can run `./scripts/setup` as its post-create / install hook (it is idempotent and runs from the worktree root).

- **Paradev:** `.paradev/config.toml` is already wired to `./scripts/setup`, so new Paradev workspaces come up ready automatically. Put personal overrides in `.paradev/config.local.toml` (gitignored).
- **Note on training paths:** Running `pnpm run compile` or `./lib/cli.js --train` directly resolves `./data/*` and `./lib/model.json` relative to the current working directory, so invoke them from the root of the worktree (`./scripts/setup` handles this automatically).

## License

[MIT](./LICENSE)
