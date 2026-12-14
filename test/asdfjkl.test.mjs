import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { describe, it } from 'node:test'
import asdfjkl, {
  averageTransitionProbability,
  createDetector,
  isGibberish,
  model,
} from '../dist/index.mjs'

const require = createRequire(import.meta.url)
const asdfjklCjs = require('../dist/index.cjs')

describe('asdfjkl (ESM)', () => {
  it('detects gibberish strings', () => {
    for (const sample of [
      'asdfjkl',
      'zxcvwerjasc',
      'nmnjcviburili',
      'ertrjiloifdfyyoiu',
      'grty iuewdiivjh',
    ]) {
      assert.equal(asdfjkl(sample), true, `expected gibberish for "${sample}"`)
      assert.equal(isGibberish(sample), true)
    }
  })

  it('recognizes natural English text', () => {
    for (const sample of [
      'Hello World!',
      'The quick brown fox jumps over the lazy dog.',
      'Project Gutenberg',
      'some long sentence, might suck?',
    ]) {
      assert.equal(
        asdfjkl(sample),
        false,
        `expected non-gibberish for "${sample}"`,
      )
      assert.equal(isGibberish(sample), false)
    }
  })

  it('is case-insensitive and normalizes accented Latin consistently', () => {
    assert.equal(asdfjkl('ASDFJKL'), true)
    assert.equal(asdfjkl('HELLO WORLD!'), false)
    assert.equal(
      averageTransitionProbability('caf\u00e9'),
      averageTransitionProbability('cafe\u0301'),
    )
  })

  it('handles empty, single-character, and non-alphabetic strings without throwing', () => {
    for (const sample of ['', 'a', ' ', '123456', '!@#$%', '🙂🚀']) {
      assert.equal(asdfjkl(sample), false)
      assert.equal(averageTransitionProbability(sample), 1)
    }
    assert.equal(asdfjkl('   '), false)
  })

  it('throws TypeError for non-string input', () => {
    for (const invalid of [null, undefined, 123, {}, []]) {
      assert.throws(() => asdfjkl(invalid), TypeError)
      assert.throws(() => averageTransitionProbability(invalid), TypeError)
    }
  })

  it('exposes a valid built-in model and default-matrix scorer', () => {
    assert.equal(model.matrix.length, 27)
    for (const row of model.matrix) {
      assert.equal(row.length, 27)
      for (const value of row) {
        assert.equal(Number.isFinite(value), true)
      }
    }
    assert.equal(Number.isFinite(model.threshold), true)
    assert.ok(
      averageTransitionProbability('Hello World!') >
        averageTransitionProbability('asdfjkl'),
    )
  })

  it('supports custom detectors via createDetector', () => {
    const strict = createDetector({ matrix: model.matrix, threshold: 0.99 })
    assert.equal(strict('Hello World!'), true)
    assert.throws(() => createDetector(null), TypeError)
  })
})

describe('asdfjkl (CJS parity)', () => {
  it('is directly callable and exposes named & default aliases', () => {
    assert.equal(typeof asdfjklCjs, 'function')
    assert.equal(asdfjklCjs('asdfjkl'), true)
    assert.equal(asdfjklCjs('Hello World!'), false)
    assert.equal(asdfjklCjs.default('asdfjkl'), true)
    assert.equal(asdfjklCjs.isGibberish('Hello World!'), false)
    assert.equal(
      asdfjklCjs.averageTransitionProbability('Hello World!'),
      averageTransitionProbability('Hello World!'),
    )
  })
})
