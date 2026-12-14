# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2026-12-14

### Breaking Changes

- Requires **Node.js 22+** (`engines.node: ">=22"`).
- Package is now native **dual ESM + CJS** with explicit `exports` (`asdfjkl` and `asdfjkl/train`) — `import asdfjkl from 'asdfjkl'` and `const asdfjkl = require('asdfjkl')` are both directly callable functions (`.default` is still attached on CJS as a migration alias).
- Non-string inputs now throw a `TypeError`.
- Removed the CLI `--train` flag and root `train()` export (which only worked from a repo checkout with `data/` present); programmatic training is now available via `asdfjkl/train`'s `trainModel({ corpus, good, bad })`.
- Compiled output moved from `lib/` to `dist/`.

### Added

- **TypeScript source & built-in declarations:** Migrated `src/` to TypeScript and bundled dual `.mjs`/`.cjs` + `.d.mts`/`.d.cts` via `tsdown`, verified under `--strict` for `NodeNext`, `Bundler`, and `CommonJS` resolution.
- **Minimal runtime footprint:** Dropped `lodash` and unused `core-js` (upgraded `commander` to `^15.1.0`, zero transitive dependencies) and replaced Babel + Mocha with TypeScript + `tsdown` + `node:test`.
- **Browser-safe root detector** with the trained model embedded (no runtime `node:fs` imports).
- Named exports `isGibberish`, `createDetector`, `model`, and `averageTransitionProbability(text, matrix?)` (now defaults to the built-in matrix).
- `asdfjkl/train` subpath exporting pure `trainModel({ corpus, good, bad })` with strict validation (throws on empty/overlapping calibration or non-finite scores).
- Positional CLI argument (`asdfjkl "Hello World!"`), proper `--try ""` handling, and escaped terminal output.
- Comprehensive `node:test` unit/CLI test suite and packed-tarball smoke test (`pnpm run test:pack`).
- GitHub Actions release workflow with npm provenance (`--provenance`).

### Fixed

- `import asdfjkl from 'asdfjkl'` failing with `TypeError` in native Node ESM.
- Consistent `NFKD` normalization for composed vs. decomposed accented Latin characters.
- Atomic model generation in `scripts/train-model.ts`.

## [0.0.7] - 2022-12-12

- Prior legacy Babel + CommonJS release.
