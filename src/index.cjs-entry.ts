import {
  averageTransitionProbability,
  createDetector,
  type GibberishModel,
  isGibberish,
  model,
} from './index.ts'

interface Asdfjkl {
  (text: string): boolean
  default: (text: string) => boolean
  isGibberish: (text: string) => boolean
  averageTransitionProbability: typeof averageTransitionProbability
  createDetector: typeof createDetector
  model: GibberishModel
}

const asdfjkl: Asdfjkl = Object.assign((text: string) => isGibberish(text), {
  default: isGibberish,
  isGibberish,
  averageTransitionProbability,
  createDetector,
  model,
})

export default asdfjkl
