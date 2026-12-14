import { defineConfig } from 'tsdown'

export default defineConfig([
  {
    entry: {
      index: 'src/index.ts',
      train: 'src/train.ts',
    },
    format: ['esm'],
    fixedExtension: true,
    dts: true,
    clean: true,
    platform: 'neutral',
  },
  {
    entry: {
      index: 'src/index.cjs-entry.ts',
    },
    format: ['cjs'],
    fixedExtension: true,
    cjsDefault: true,
    dts: true,
    clean: false,
    platform: 'neutral',
  },
  {
    entry: {
      train: 'src/train.ts',
    },
    format: ['cjs'],
    fixedExtension: true,
    dts: true,
    clean: false,
    platform: 'neutral',
  },
  {
    entry: {
      cli: 'src/cli.ts',
    },
    format: ['esm'],
    fixedExtension: true,
    dts: false,
    clean: false,
    platform: 'node',
    banner: {
      js: '#!/usr/bin/env node',
    },
    plugins: [
      {
        name: 'externalize-index',
        resolveId(source) {
          if (source === './index.ts') {
            return { id: './index.mjs', external: true }
          }
          return null
        },
      },
    ],
  },
])
