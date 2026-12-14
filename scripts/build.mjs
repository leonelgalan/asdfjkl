import {
  chmodSync,
  copyFileSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { trainModel } from '../src/train.js'

const ROOT_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)
const DIST_DIR = path.join(ROOT_DIR, 'dist')
const TMP_DIR = path.join(ROOT_DIR, `.dist-build-${process.pid}`)

function toCjsCore(source) {
  return `${source
    .replace(/^export const /gm, 'const ')
    .replace(/^export function /gm, 'function ')
    .replace(/^export \{[^}]+\}\s*$/gm, '')
    .trimEnd()}\n\nmodule.exports = {\n  ACCEPTED_CHARS,\n  CHAR_POS,\n  normalize,\n  averageTransitionProbability,\n  createDetector,\n}\n`
}

function toCjsTrain(source) {
  return `${source
    .replace(
      /^import \{([^}]+)\} from '\.\/core\.js'$/m,
      "const {$1} = require('./core.cjs')",
    )
    .replace(/^export function /gm, 'function ')
    .trimEnd()}\n\nmodule.exports = { trainModel }\n`
}

const corpus = readFileSync(path.join(ROOT_DIR, 'data/big.txt'), 'utf8')
const good = readFileSync(path.join(ROOT_DIR, 'data/good.txt'), 'utf8')
const bad = readFileSync(path.join(ROOT_DIR, 'data/bad.txt'), 'utf8')
const model = trainModel({ corpus, good, bad })
const modelJson = JSON.stringify(model)

rmSync(TMP_DIR, { recursive: true, force: true })
mkdirSync(TMP_DIR, { recursive: true })

try {
  const coreSource = readFileSync(path.join(ROOT_DIR, 'src/core.js'), 'utf8')
  const trainSource = readFileSync(path.join(ROOT_DIR, 'src/train.js'), 'utf8')

  writeFileSync(
    path.join(TMP_DIR, 'model.mjs'),
    `export default ${modelJson}\n`,
    'utf8',
  )
  writeFileSync(
    path.join(TMP_DIR, 'model.cjs'),
    `module.exports = ${modelJson}\n`,
    'utf8',
  )

  writeFileSync(path.join(TMP_DIR, 'core.mjs'), coreSource, 'utf8')
  writeFileSync(path.join(TMP_DIR, 'core.cjs'), toCjsCore(coreSource), 'utf8')

  writeFileSync(
    path.join(TMP_DIR, 'index.mjs'),
    `import {
  averageTransitionProbability as computeAverageTransitionProbability,
  createDetector,
} from './core.mjs'
import model from './model.mjs'

const asdfjkl = createDetector(model)

export function averageTransitionProbability(text, probabilityMatrix = model.matrix) {
  return computeAverageTransitionProbability(text, probabilityMatrix)
}

export { asdfjkl as isGibberish, createDetector, model }
export default asdfjkl
`,
    'utf8',
  )

  writeFileSync(
    path.join(TMP_DIR, 'index.cjs'),
    `const {
  averageTransitionProbability: computeAverageTransitionProbability,
  createDetector,
} = require('./core.cjs')
const model = require('./model.cjs')

const asdfjkl = createDetector(model)

function averageTransitionProbability(text, probabilityMatrix = model.matrix) {
  return computeAverageTransitionProbability(text, probabilityMatrix)
}

asdfjkl.default = asdfjkl
asdfjkl.isGibberish = asdfjkl
asdfjkl.averageTransitionProbability = averageTransitionProbability
asdfjkl.createDetector = createDetector
asdfjkl.model = model

module.exports = asdfjkl
`,
    'utf8',
  )

  writeFileSync(
    path.join(TMP_DIR, 'train.mjs'),
    trainSource.replace("from './core.js'", "from './core.mjs'"),
    'utf8',
  )
  writeFileSync(
    path.join(TMP_DIR, 'train.cjs'),
    toCjsTrain(trainSource),
    'utf8',
  )

  const cliDest = path.join(TMP_DIR, 'cli.mjs')
  copyFileSync(path.join(ROOT_DIR, 'src/cli.js'), cliDest)
  chmodSync(cliDest, 0o755)

  for (const typeFile of [
    'index.d.mts',
    'index.d.cts',
    'train.d.mts',
    'train.d.cts',
  ]) {
    copyFileSync(
      path.join(ROOT_DIR, 'types', typeFile),
      path.join(TMP_DIR, typeFile),
    )
  }

  rmSync(DIST_DIR, { recursive: true, force: true })
  renameSync(TMP_DIR, DIST_DIR)
} catch (error) {
  rmSync(TMP_DIR, { recursive: true, force: true })
  throw error
}
