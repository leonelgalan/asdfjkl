# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- CLI no longer crashes with an unhandled `EPIPE` error when its output is closed early (for example `asdfjkl --stdin < words.txt | head -1`).
- README `--json` example now shows the score the built-in model actually returns.

### Changed

- README documents that custom matrices hold natural-log probabilities and quantifies how unreliable 2–3 letter input is.

## [1.1.0] - 2026-12-15

### Added

- Opt-in scriptable CLI flags: `--json` (`{ text, gibberish, score }` per input), `--stdin` (evaluate one line per input line without implicit stdin reading), and `--exit-code` (exit `1` when any evaluated input is gibberish).
- `typesVersions` mapping in `package.json` so `asdfjkl/train` resolves types cleanly under legacy TypeScript `node10` module resolution.

### Changed

- Replaced `commander` in the CLI with Node's built-in `node:util` `parseArgs`, removing the last runtime dependency so `asdfjkl` is now zero-dependency.

## [1.0.0] - 2026-12-14

### Breaking Changes

- Requires **Node.js `>=22.18.0`** (`engines.node: ">=22.18.0"`).
- Package is now native **dual ESM + CJS** with explicit `exports` (`asdfjkl`, `asdfjkl/train`, and `asdfjkl/package.json`) — `import asdfjkl from 'asdfjkl'` and `const asdfjkl = require('asdfjkl')` are both directly callable functions (`.default` is still attached on CJS as a migration alias).
- Deep imports such as `asdfjkl/lib/*` are no longer exposed; compiled output moved from `lib/` to `dist/`.
- Non-string inputs now throw a `TypeError`.
- Removed the CLI `--train` flag and root `train()` export (which only worked from a repo checkout with `data/` present); programmatic training is now available via `asdfjkl/train`'s `trainModel({ corpus, good, bad })`.
- CLI displayed input is now JSON-escaped (`JSON.stringify`) to prevent terminal control-sequence spoofing.

### Changed

- Accented Latin characters are now `NFKD`-normalized before filtering, so composed and decomposed forms (e.g. `"café"`) score identically and retain their base Latin letter (changing scores for accented input compared with `0.0.7`).
- Dropped `lodash` and unused `core-js` (upgraded `commander` to `^15.1.0`, zero transitive dependencies) and replaced Babel + Mocha with TypeScript + `tsdown` + `node:test`.

### Added

- **TypeScript source & built-in declarations:** Migrated `src/` to TypeScript and bundled dual `.mjs`/`.cjs` + `.d.mts`/`.d.cts` via `tsdown`, verified under `--strict` for `NodeNext`, `Bundler`, and `CommonJS` resolution.
- **Browser-safe root detector** with a deeply frozen, embedded model (no runtime `node:fs` imports).
- Named exports `isGibberish`, `createDetector` (with full 27×27 finite-matrix & threshold validation), `model`, and `averageTransitionProbability(text, matrix?)` (now defaults to the built-in matrix).
- `asdfjkl/train` subpath exporting pure `trainModel({ corpus, good, bad })` with strict input and calibration validation.
- Positional CLI argument (`asdfjkl "Hello World!"`) and proper `--try ""` handling while preserving `-V` / `--version`.
- Comprehensive `node:test` unit/CLI test suite and packed-tarball smoke test (`pnpm run test:pack`).
- Split GitHub Actions release workflow staging verified tarballs via npm Trusted Publishing (`npm stage publish` + OIDC provenance, 2FA-gated approval).

### Fixed

- `import asdfjkl from 'asdfjkl'` failing with `TypeError` in native Node ESM.
- Atomic model generation in `scripts/train-model.ts`.

## [0.0.7] - 2022-12-12

- Legacy Babel + CommonJS release (0.0.1–0.0.7 were published prior to git tagging).

[Unreleased]: https://github.com/leonelgalan/asdfjkl/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/leonelgalan/asdfjkl/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/leonelgalan/asdfjkl/releases/tag/v1.0.0
