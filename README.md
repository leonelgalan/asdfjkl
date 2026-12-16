# asdfjkl

[![Node CI](https://github.com/leonelgalan/asdfjkl/actions/workflows/nodejs.yml/badge.svg)](https://github.com/leonelgalan/asdfjkl/actions/workflows/nodejs.yml)
[![npm Version](https://badge.fury.io/js/asdfjkl.svg)](https://www.npmjs.com/package/asdfjkl)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

Determines if text contains gibberish. Zero runtime dependencies, native ESM & CommonJS, built-in TypeScript types, and works in both Node.js and browsers.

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

# Machine-readable JSON output ({ text, gibberish, score })
npx asdfjkl --json "asdfjkl"
# {"text":"asdfjkl","gibberish":true,"score":0.00251...}

# Stream lines from stdin and exit 1 if any line is gibberish
printf "Hello World!\nasdfjkl\n" | npx asdfjkl --stdin --json --exit-code
```

By default, the CLI prints `Result for "<text>": true|false` and exits `0` for valid evaluations (non-zero on invalid flags or conflicting arguments). Opt-in flags:

- `--json`: prints one JSON object per input (`{ text, gibberish, score }`)
- `--stdin`: reads lines from standard input and evaluates each line (never reads stdin unless passed)
- `--exit-code`: exits with status `1` if any evaluated input is gibberish
- `-V`, `--version`: prints the package version
- `-h`, `--help`: prints usage help

## API

### `asdfjkl(text)` / `isGibberish(text)`

Returns `true` if `text` looks like gibberish, `false` otherwise. Throws a `TypeError` if `text` is not a string.

```js
import asdfjkl, { isGibberish } from 'asdfjkl'

isGibberish('zxcvwerjasc') // true
asdfjkl('The quick brown fox') // false
```

### `averageTransitionProbability(text, probabilityMatrix?)`

Returns the geometric mean character-bigram transition probability for `text` (higher means more natural English). Defaults to the built-in `model.matrix`; a custom matrix must hold natural-log probabilities, as produced by `trainModel`.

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

The built-in model is trained from `data/big.txt` during `pnpm run build`. It computes a 27×27 Markov transition matrix over `a–z` and space, then chooses a threshold between known good and bad samples. See the original [Gibberish-Detector README](https://github.com/rrenaud/Gibberish-Detector#how-it-works) for background.

- **Training corpus provenance (`data/big.txt`):** `data/big.txt` is Peter Norvig's [`big.txt`](https://norvig.com/big.txt) from [How to Write a Spelling Corrector](https://norvig.com/spell-correct.html) (inherited from Rob Renaud's `Gibberish-Detector`). It concatenates public-domain Project Gutenberg texts (beginning with _The Adventures of Sherlock Holmes_), Wiktionary word-frequency lists, and a short trailing Python snippet. The file itself carries no separate license header; it is used only at build time to compute the 27×27 statistical transition matrix and is not shipped in the published npm tarball.
- **English alphabet only:** Input is `NFKD`-normalized, lowercased, and filtered to `a–z` and spaces.
- **Short, numeric, or non-Latin input:** Strings with fewer than 2 accepted characters (such as `""`, `"a"`, `"1234"`, or emoji-only strings) and non-Latin scripts (such as Cyrillic or CJK, which reduce to spaces or empty strings) return `false`.
- **Short input:** Scores come from very few bigrams, so 2–3 letter input is unreliable: roughly 11–16% of common 2–3 letter English words (such as `"ok"`, `"SQL"`, `"UX"`, or `"hmm"`) are flagged as gibberish, versus under 2% from 4 letters up. Words with rare letter pairs (such as `"rhythm"`) can also be flagged, while keyboard patterns with common pairs (such as `"qwerty"`) can pass.

## Migrating from 0.x

- **Node.js `>=22.18.0`** is now required.
- **Direct callable exports:** `import asdfjkl from 'asdfjkl'` and `const asdfjkl = require('asdfjkl')` are now directly callable (`require('asdfjkl').default` still works as a migration alias).
- **Deep imports removed:** `asdfjkl/lib/*` is no longer exposed; import from `asdfjkl` or `asdfjkl/train`.
- **Training moved:** the CLI `--train` flag and root `train()` export were removed; use `trainModel` from `asdfjkl/train` for custom models.
- **Input validation & accented text:** non-string inputs now throw `TypeError`, and accented Latin text is `NFKD`-normalized before scoring.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for local setup (`mise` + `pnpm`), Git worktree instructions, common scripts, and PR guidelines.

## License

[MIT](./LICENSE)
