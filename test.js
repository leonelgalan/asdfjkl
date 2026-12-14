/* global describe, it */

import assert from 'node:assert'
import asdfjkl from './lib/asdfjkl'

describe('asdfjkl', () => {
  const gibberish = 'asdfjkl'
  const properEnglish = 'Hello World!'

  it(`should detect gibberish in "${gibberish}"`, () => {
    assert.strictEqual(asdfjkl(gibberish), true)
  })

  it(`shouldn't detect gibberish in "${properEnglish}"`, () => {
    assert.strictEqual(asdfjkl(properEnglish), false)
  })
})
