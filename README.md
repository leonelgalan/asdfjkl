# asdfjkl

[![Node CI](https://github.com/leonelgalan/asdfjkl/actions/workflows/nodejs.yml/badge.svg)](https://github.com/leonelgalan/asdfjkl/actions/workflows/nodejs.yml)
[![npm Version](https://badge.fury.io/js/asdfjkl.svg)](https://www.npmjs.com/package/asdfjkl)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

Determines if text contains gibberish. Native ESM & CommonJS, built-in TypeScript types, and works in both Node.js and browsers.

Based on Rob Renaud's [Gibberish-Detector](https://github.com/rrenaud/Gibberish-Detector) (Python), inspired by the [PHP](https://github.com/buggedcom/Gibberish-Detector-PHP) and [Ruby](https://github.com/mchitten/gibberish_detector) ports.

## Installation

```bash
npm install asdfjkl
# or
pnpm add asdfjkl
```

Requires Node.js `>=22.18.0` (or any modern browser/bundler).

## Usage

### ESM / TypeScript / Browsers

```js
import asdfjkl from 'asdfjkl'

asdfjkl('asdfjkl')
// true
asdfjkl('Hello World!')
// false
```

_(If you use TypeScript with legacy `moduleResolution: "node10"` and `module: "CommonJS"`, enable `esModuleInterop: true` for default imports.)_

### CommonJS

```js
const asdfjkl = require('asdfjkl')

asdfjkl('asdfjkl')
// true
asdfjkl('Hello World!')
// false
```

### CLI

```bash
npx asdfjkl "asdfjkl"
# Result for "asdfjkl": true

npx asdfjkl --try "Hello World!"
# Result for "Hello World!": false

# Inputs starting with "-" need "--"
npx asdfjkl -- -asdfjkl
# Result for "-asdfjkl": true
```

The CLI prints the result and exits `0` for valid evaluations regardless of whether the text is gibberish (non-zero on invalid flags or conflicting arguments). Use `-V` / `--version` for the version and `-h` / `--help` for help.

## API

### `asdfjkl(text)` / `isGibberish(text)`

Returns `true` if `text` looks like gibberish, `false` otherwise. Throws a `TypeError` if `text` is not a string.

```js
import asdfjkl, { isGibberish } from 'asdfjkl'

isGibberish('zxcvwerjasc') // true
asdfjkl('The quick brown fox') // false
```

### `averageTransitionProbability(text, probabilityMatrix?)`

Returns the geometric mean character-bigram transition probability for `text` (higher means more natural English). Defaults to the built-in `model.matrix`.

```js
import { averageTransitionProbability, model } from 'asdfjkl'

averageTransitionProbability('Hello World!') // > model.threshold
averageTransitionProbability('asdfjkl') // <= model.threshold
```

### `createDetector(model)` & `asdfjkl/train`

Build a detector with your own corpus and calibration samples (in Node or the browser) and optionally serialize the resulting JSON model:

```ts
import { readFileSync, writeFileSync } from 'node:fs'
import { createDetector } from 'asdfjkl'
import { trainModel } from 'asdfjkl/train'

const customModel = trainModel({
  corpus: readFileSync('./my-corpus.txt', 'utf8'),
  good: ['hello world', 'normal english sentence'],
  bad: ['zxqjvkwp', 'qxzjvwkpm'],
})

writeFileSync('./my-model.json', JSON.stringify(customModel))

const detect = createDetector(customModel)
detect('zxqjvkwp') // true
```

## How it works & limitations

The built-in model is trained from an English text corpus (`data/big.txt`, including _The Adventures of Sherlock Holmes_ and other Project Gutenberg texts) during `pnpm run build`. It computes a 27×27 Markov transition matrix over `a–z` and space, then chooses a threshold between known good and bad samples. See the original [Gibberish-Detector README](https://github.com/rrenaud/Gibberish-Detector#how-it-works) for background.

- **English alphabet only:** Input is `NFKD`-normalized, lowercased, and filtered to `a–z` and spaces.
- **Short, numeric, or non-Latin input:** Strings with fewer than 2 accepted characters (such as `""`, `"a"`, `"1234"`, or emoji-only strings) and non-Latin scripts (such as Cyrillic or CJK, which reduce to spaces or empty strings) return `false`.
- **Short English words & acronyms:** Because scoring relies on character bigrams, very short words or acronyms with uncommon letter pairs (such as `"ok"`, `"SQL"`, `"UX"`, `"hmm"`, or `"rhythm"`) can be flagged as gibberish, while some keyboard patterns with common pairs (such as `"qwerty"`) can pass.

## Migrating from 0.x

- **Node.js `>=22.18.0`** is now required.
- **Direct callable exports:** `import asdfjkl from 'asdfjkl'` and `const asdfjkl = require('asdfjkl')` are now directly callable (`require('asdfjkl').default` still works as a migration alias).
- **Deep imports removed:** `asdfjkl/lib/*` is no longer exposed; import from `asdfjkl` or `asdfjkl/train`.
- **Training moved:** the CLI `--train` flag and root `train()` export were removed; use `trainModel` from `asdfjkl/train` for custom models.
- **Input validation & accented text:** non-string inputs now throw `TypeError`, and accented Latin text is `NFKD`-normalized before scoring.

## Development

### Prerequisites

- [mise](https://mise.jdx.dev) (recommended — reads `mise.toml` to install the project's Node.js and pnpm versions)
- Or Node.js `>=22.18.0` and pnpm 10+ installed directly

### Quick start (fresh clone)

```bash
git clone https://github.com/leonelgalan/asdfjkl.git
cd asdfjkl
./scripts/setup
```

`./scripts/setup` trusts and installs `mise.toml` tools (when `mise` is available), runs `pnpm install --frozen-lockfile`, and runs the `prepare` hook (`scripts/train-model.ts` + `tsdown`) to train the model and emit `dist/`.

### Common commands

```bash
pnpm test            # Lint (Biome), train + build dist/, typecheck (tsc), and run node:test suite
pnpm run test:pack   # Pack tarball and verify ESM, CJS, CLI, TS, and browser safety
pnpm run lint        # Run Biome checks (lint + format + import sorting)
pnpm run format      # Auto-fix formatting and safe Biome checks
pnpm run typecheck   # Run strict TypeScript checking (tsc --noEmit)
pnpm run train       # Retrain src/model.generated.ts from data/
pnpm run build       # Retrain model and bundle dist/ with tsdown
./dist/cli.mjs "asdfjkl"  # Test the built CLI locally
```

If you use `mise`, you can also run `mise run setup`.

## Working with Git Worktrees

Fresh worktrees do not carry gitignored build artifacts (`node_modules/`, `src/model.generated.ts`, and `dist/`), so each new worktree needs a quick bootstrap before running tests or the CLI. Because this repo uses `pnpm`, dependencies are hard-linked from pnpm's global store, making per-worktree installs fast and lightweight on disk.

```bash
git worktree add ../asdfjkl-my-feature -b my-feature
cd ../asdfjkl-my-feature
./scripts/setup
```

Any worktree manager or automation can run `./scripts/setup` as its post-create / install hook (it is idempotent and runs from the worktree root).

## License

[MIT](./LICENSE)
