import {
  averageTransitionProbability as computeAverageTransitionProbability,
  createDetector,
  type GibberishModel,
} from './core.ts'
import { model } from './model.generated.ts'

const detect = createDetector(model)

export function averageTransitionProbability(
  text: string,
  probabilityMatrix: readonly (readonly number[])[] = model.matrix,
): number {
  return computeAverageTransitionProbability(text, probabilityMatrix)
}

export function isGibberish(text: string): boolean {
  return detect(text)
}

export { createDetector, type GibberishModel, model }
export default isGibberish
