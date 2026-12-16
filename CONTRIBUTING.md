# Contributing to `asdfjkl`

Thanks for your interest in contributing to `asdfjkl`!

## Prerequisites

- [mise](https://mise.jdx.dev) (recommended — reads `mise.toml` to install the project's Node.js and pnpm versions)
- Or Node.js `>=22.18.0` and pnpm 10+ installed directly

## Quick start (fresh clone)

```bash
git clone https://github.com/leonelgalan/asdfjkl.git
cd asdfjkl
./scripts/setup
```

`./scripts/setup` trusts and installs `mise.toml` tools (when `mise` is available), runs `pnpm install --frozen-lockfile`, installs git hooks via `lefthook`, and runs the `prepare` build to train the model and emit `dist/`.

## Common commands

```bash
pnpm test              # Lint (Biome), build dist/, typecheck (tsc), and run node:test suite
pnpm run build         # Retrain model and bundle dist/ with tsdown (test:coverage, test:pack, and check:pkg test dist/)
pnpm run test:coverage # Run unit/CLI tests with Node's built-in coverage thresholds
pnpm run test:pack     # Pack tarball and verify ESM, CJS, CLI, TS, and browser safety
pnpm run check:pkg     # Run publint and @arethetypeswrong/cli against the packed package
pnpm run lint          # Run Biome checks (lint + format + import sorting)
pnpm run format        # Auto-fix formatting and safe Biome checks
pnpm run typecheck     # Run strict TypeScript checking (tsc --noEmit)
pnpm run train         # Retrain src/model.generated.ts from data/
./dist/cli.mjs "asdfjkl"  # Test the built CLI locally
```

`pnpm install` builds `dist/` through the `prepare` script. If you install with `--ignore-scripts`, or change `src/` or `data/`, run `pnpm run build` before the commands that test `dist/`.

If you use `mise`, you can also run `mise run setup`.

## Working with Git Worktrees

Fresh worktrees do not carry gitignored build artifacts (`node_modules/`, `src/model.generated.ts`, and `dist/`), so each new worktree needs a quick bootstrap before running tests or the CLI. Because this repo uses `pnpm`, dependencies are hard-linked from pnpm's global store, making per-worktree installs fast and lightweight on disk.

```bash
git worktree add ../asdfjkl-my-feature -b my-feature
cd ../asdfjkl-my-feature
./scripts/setup
```

Any worktree manager or automation can run `./scripts/setup` as its post-create / install hook (it is idempotent and runs from the worktree root).

## Pre-commit hooks

A `lefthook` pre-commit hook runs `pnpm run lint` (Biome) on staged changes so unformatted or lint-failing files are caught before committing. Hooks are installed automatically on `pnpm install` (or manually via `pnpm exec lefthook install`).

## Submitting a Pull Request

1. Fork or branch off `main`.
2. Keep changes focused and add tests in `test/` for new behavior or bug fixes.
3. Run `pnpm test` and `pnpm run test:pack` before opening a PR.
4. Explain what changed and why in your commit messages and PR description.
5. Follow the [Code of Conduct](./CODE_OF_CONDUCT.md).
