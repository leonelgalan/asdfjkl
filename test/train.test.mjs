import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { describe, it } from 'node:test'
import { createDetector } from '../dist/index.mjs'
import { trainModel } from '../dist/train.mjs'

const require = createRequire(import.meta.url)
const { trainModel: trainModelCjs } = require('../dist/train.cjs')

describe('trainModel', () => {
  const sampleCorpus = [
    'the quick brown fox jumps over the lazy dog',
    'hello world this is a simple english training corpus',
    'character transitions in normal english words are predictable',
  ]
  const good = ['hello world', 'the quick brown fox']
  const bad = ['zxqjvkwp', 'qxzjvwkpm']

  it('trains a valid 27x27 model with finite values (ESM and CJS)', () => {
    const esmModel = trainModel({ corpus: sampleCorpus, good, bad })
    const cjsModel = trainModelCjs({ corpus: sampleCorpus, good, bad })

    assert.deepEqual(cjsModel, esmModel)
    assert.equal(esmModel.matrix.length, 27)
    assert.equal(Number.isFinite(esmModel.threshold), true)

    const detect = createDetector(esmModel)
    assert.equal(detect('hello world'), false)
    assert.equal(detect('zxqjvkwp'), true)
  })

  it('throws TypeError for missing or non-string inputs', () => {
    for (const invalid of [
      null,
      undefined,
      {},
      { corpus: 123, good, bad },
      { corpus: [123], good, bad },
      { corpus: sampleCorpus, good: null, bad },
      { corpus: sampleCorpus, good, bad: 42 },
    ]) {
      assert.throws(() => trainModel(invalid), TypeError)
    }
  })

  it('rejects empty corpus or empty calibration samples', () => {
    assert.throws(() => trainModel({ corpus: '', good, bad }), /corpus/i)
    assert.throws(
      () => trainModel({ corpus: sampleCorpus, good: [], bad }),
      /good/i,
    )
    assert.throws(
      () => trainModel({ corpus: sampleCorpus, good, bad: '' }),
      /bad/i,
    )
  })

  it('throws when good and bad calibration scores overlap', () => {
    assert.throws(
      () =>
        trainModel({
          corpus: sampleCorpus,
          good: ['zxqjvkwp'],
          bad: ['hello world'],
        }),
      /overlap/i,
    )
  })
})
