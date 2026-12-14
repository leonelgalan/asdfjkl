import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { trainModel } from '../src/train.ts'

const ROOT_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)
const OUT_FILE = path.join(ROOT_DIR, 'src/model.generated.ts')
const TMP_FILE = `${OUT_FILE}.${process.pid}.tmp`

const corpus = readFileSync(path.join(ROOT_DIR, 'data/big.txt'), 'utf8')
const good = readFileSync(path.join(ROOT_DIR, 'data/good.txt'), 'utf8')
const bad = readFileSync(path.join(ROOT_DIR, 'data/bad.txt'), 'utf8')

const model = trainModel({ corpus, good, bad })
const content = `import { freezeModel, type GibberishModel } from './core.ts'\n\nexport const model: GibberishModel = freezeModel(${JSON.stringify(model)})\n`

writeFileSync(TMP_FILE, content, 'utf8')
renameSync(TMP_FILE, OUT_FILE)
