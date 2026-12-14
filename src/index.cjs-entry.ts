import {
  type GibberishModel as CoreGibberishModel,
  averageTransitionProbability as defaultAverageTransitionProbability,
  createDetector as defaultCreateDetector,
  isGibberish as defaultIsGibberish,
  model as defaultModel,
} from './index.ts'

function asdfjkl(text: string): boolean {
  return defaultIsGibberish(text)
}

namespace asdfjkl {
  export type GibberishModel = CoreGibberishModel
  export const isGibberish = defaultIsGibberish
  export const averageTransitionProbability =
    defaultAverageTransitionProbability
  export const createDetector = defaultCreateDetector
  export const model = defaultModel
}

declare namespace asdfjkl {
  export { asdfjkl as default }
}

Object.assign(asdfjkl, { default: asdfjkl })

export default asdfjkl
