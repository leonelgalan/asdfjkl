export interface GibberishModel {
  readonly matrix: readonly (readonly number[])[]
  readonly threshold: number
}

export const ACCEPTED_CHARS = 'abcdefghijklmnopqrstuvwxyz '

export const CHAR_POS: Record<string, number> = Object.create(null)
for (let i = 0; i < ACCEPTED_CHARS.length; i++) {
  CHAR_POS[ACCEPTED_CHARS[i]] = i
}

export function normalize(text: string): string[] {
  if (typeof text !== 'string') {
    throw new TypeError(`Expected a string, got ${typeof text}`)
  }

  const folded = text.normalize('NFKD').toLowerCase()
  const filtered: string[] = []
  for (let i = 0; i < folded.length; i++) {
    const ch = folded[i]
    if (CHAR_POS[ch] !== undefined) {
      filtered.push(ch)
    }
  }
  return filtered
}

export function averageTransitionProbability(
  text: string,
  probabilityMatrix: readonly (readonly number[])[],
): number {
  const filtered = normalize(text)
  let logProbabilitySum = 0
  let transitionCount = 0

  for (let i = 0; i < filtered.length - 1; i++) {
    const a = CHAR_POS[filtered[i]]
    const b = CHAR_POS[filtered[i + 1]]
    logProbabilitySum += probabilityMatrix[a][b]
    transitionCount += 1
  }

  return Math.exp(logProbabilitySum / (transitionCount || 1))
}

export function createDetector(
  model: GibberishModel,
): (text: string) => boolean {
  if (
    !model ||
    !Array.isArray(model.matrix) ||
    typeof model.threshold !== 'number'
  ) {
    throw new TypeError('Invalid model: expected { matrix, threshold }')
  }

  return function asdfjkl(text: string): boolean {
    return averageTransitionProbability(text, model.matrix) <= model.threshold
  }
}
