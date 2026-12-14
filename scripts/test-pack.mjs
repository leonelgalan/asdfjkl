import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)
const TSC_BIN = path.join(ROOT_DIR, 'node_modules/.bin/tsc')
const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'asdfjkl-pack-test-'))

function run(cmd, args, cwd) {
  return execFileSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })
}

try {
  // 1. Verify library modules (everything except cli.mjs) have zero Node built-in imports.
  for (const file of readdirSync(path.join(ROOT_DIR, 'dist'))) {
    if (file === 'cli.mjs' || !/\.(mjs|cjs)$/.test(file)) continue
    const content = readFileSync(path.join(ROOT_DIR, 'dist', file), 'utf8')
    assert.doesNotMatch(
      content,
      /\bnode:|require\(['"](?:fs|path|url|util)['"]\)|from ['"](?:fs|path|url|util)['"]/,
      `Expected dist/${file} to remain browser-safe (no Node built-ins)`,
    )
  }

  // 2. Pack tarball into an isolated directory and install into a consumer project.
  const packDir = path.join(tmpDir, 'pack')
  mkdirSync(packDir, { recursive: true })
  run('npm', ['pack', '--pack-destination', packDir], ROOT_DIR)
  const tarballName = readdirSync(packDir).find((file) => file.endsWith('.tgz'))
  assert.ok(tarballName, 'Expected npm pack to produce a .tgz tarball')
  const tarball = path.join(packDir, tarballName)

  const consumerDir = path.join(tmpDir, 'consumer')
  mkdirSync(consumerDir, { recursive: true })
  writeFileSync(
    path.join(consumerDir, 'package.json'),
    JSON.stringify(
      { name: 'consumer', private: true, type: 'module' },
      null,
      2,
    ),
  )
  run('npm', ['install', '--no-audit', '--no-fund', tarball], consumerDir)

  // 3. Test exact README Usage snippet in native Node ESM.
  const esmOut = run(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `
import asdfjkl, { isGibberish, averageTransitionProbability } from 'asdfjkl'
import { trainModel } from 'asdfjkl/train'
import pkg from 'asdfjkl/package.json' with { type: 'json' }
import assert from 'node:assert/strict'

assert.equal(asdfjkl('asdfjkl'), true)
assert.equal(asdfjkl('Hello World!'), false)
assert.equal(isGibberish('asdfjkl'), true)
assert.ok(averageTransitionProbability('Hello World!') > averageTransitionProbability('asdfjkl'))
assert.equal(typeof trainModel, 'function')
assert.equal(pkg.name, 'asdfjkl')
console.log('ESM OK')
`,
    ],
    consumerDir,
  ).trim()
  assert.equal(esmOut, 'ESM OK')

  // 4. Test native Node CJS (callable directly + .default migration alias).
  const cjsOut = run(
    process.execPath,
    [
      '-e',
      `
const asdfjkl = require('asdfjkl')
const { trainModel } = require('asdfjkl/train')
const pkg = require('asdfjkl/package.json')
const assert = require('node:assert/strict')

assert.equal(asdfjkl('asdfjkl'), true)
assert.equal(asdfjkl('Hello World!'), false)
assert.equal(asdfjkl.default('asdfjkl'), true)
assert.equal(asdfjkl.isGibberish('Hello World!'), false)
assert.equal(typeof trainModel, 'function')
assert.equal(pkg.name, 'asdfjkl')
console.log('CJS OK')
`,
    ],
    consumerDir,
  ).trim()
  assert.equal(cjsOut, 'CJS OK')

  // 5. Test installed CLI binary from a foreign CWD.
  const binPath = path.join(consumerDir, 'node_modules/.bin/asdfjkl')
  assert.equal(
    run(binPath, ['--try', 'asdfjkl'], os.tmpdir()).trim(),
    'Result for "asdfjkl": true',
  )
  assert.equal(
    run(binPath, ['Hello World!'], os.tmpdir()).trim(),
    'Result for "Hello World!": false',
  )

  // 6. Test TypeScript strict mode under NodeNext (ESM + CJS), Bundler, and CommonJS.
  writeFileSync(
    path.join(consumerDir, 'check-esm.mts'),
    `import asdfjkl, { isGibberish, averageTransitionProbability, createDetector, model, type GibberishModel } from 'asdfjkl'
import { trainModel } from 'asdfjkl/train'
const a: boolean = asdfjkl('asdfjkl')
const b: boolean = isGibberish('Hello World!')
const s: number = averageTransitionProbability('Hello World!')
const m: GibberishModel = model
const d = createDetector(m)
const c: boolean = d('test')
const trained: GibberishModel = trainModel({ corpus: 'hello world', good: ['hello'], bad: ['zxqjv'] })
export { a, b, c, s, trained }
`,
  )
  writeFileSync(
    path.join(consumerDir, 'check-cjs.cts'),
    `import asdfjkl = require('asdfjkl')
import train = require('asdfjkl/train')
const a: boolean = asdfjkl('asdfjkl')
const b: boolean = asdfjkl.isGibberish('Hello World!')
const s: number = asdfjkl.averageTransitionProbability('Hello World!')
const m: asdfjkl.GibberishModel = asdfjkl.model
const trained: asdfjkl.GibberishModel = train.trainModel({ corpus: 'hello world', good: ['hello'], bad: ['zxqjv'] })
export = { a, b, s, m, trained }
`,
  )
  writeFileSync(
    path.join(consumerDir, 'check-default.ts'),
    `import asdfjkl from 'asdfjkl'
const a: boolean = asdfjkl('asdfjkl')
const b: boolean = asdfjkl('Hello World!')
export { a, b }
`,
  )

  run(
    TSC_BIN,
    [
      '--noEmit',
      '--strict',
      '--module',
      'NodeNext',
      '--moduleResolution',
      'NodeNext',
      'check-esm.mts',
      'check-cjs.cts',
    ],
    consumerDir,
  )
  run(
    TSC_BIN,
    [
      '--noEmit',
      '--strict',
      '--module',
      'ESNext',
      '--moduleResolution',
      'Bundler',
      'check-default.ts',
    ],
    consumerDir,
  )
  run(
    TSC_BIN,
    [
      '--noEmit',
      '--strict',
      '--module',
      'CommonJS',
      '--moduleResolution',
      'Node10',
      '--esModuleInterop',
      'check-default.ts',
    ],
    consumerDir,
  )

  console.log(
    'Packed tarball smoke tests passed (ESM, CJS, CLI, TS NodeNext/Bundler/CommonJS, browser-safe)',
  )
} finally {
  rmSync(tmpDir, { recursive: true, force: true })
}
