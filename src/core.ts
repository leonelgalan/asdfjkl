export interface GibberishModel {
  readonly matrix: readonly (readonly number[])[]
  readonly threshold: number
}

export const ACCEPTED_CHARS = 'abcdefghijklmnopqrstuvwxyz '

export const CHAR_POS: Record<string, number> = Object.create(null)
for (let i = 0; i < ACCEPTED_CHARS.length; i++) {
  CHAR_POS[ACCEPTED_CHARS[i]] = i
}

export function validateMatrix(
  matrix: unknown,
): asserts matrix is readonly (readonly number[])[] {
  const size = ACCEPTED_CHARS.length
  if (!Array.isArray(matrix) || matrix.length !== size) {
    throw new TypeError(
      `Invalid model matrix: expected a ${size}x${size} array of finite numbers`,
    )
  }
  for (let i = 0; i < size; i++) {
    const row = matrix[i]
    if (!Array.isArray(row) || row.length !== size) {
      throw new TypeError(
        `Invalid model matrix: row ${i} must have length ${size}`,
      )
    }
    for (let j = 0; j < size; j++) {
      if (typeof row[j] !== 'number' || !Number.isFinite(row[j])) {
        throw new TypeError(
          `Invalid model matrix: non-finite value at [${i}][${j}]`,
        )
      }
    }
  }
}

export function freezeModel(model: GibberishModel): GibberishModel {
  if (!model || typeof model !== 'object') {
    throw new TypeError('Invalid model: expected { matrix, threshold }')
  }
  validateMatrix(model.matrix)
  if (
    typeof model.threshold !== 'number' ||
    !Number.isFinite(model.threshold)
  ) {
    throw new TypeError('Invalid model threshold: expected a finite number')
  }

  const matrix = Object.freeze(
    model.matrix.map((row) => Object.freeze([...row])),
  )
  return Object.freeze({ matrix, threshold: model.threshold })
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

export function computeAverageTransitionProbability(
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

export function averageTransitionProbability(
  text: string,
  probabilityMatrix: readonly (readonly number[])[],
): number {
  validateMatrix(probabilityMatrix)
  return computeAverageTransitionProbability(text, probabilityMatrix)
}

export function createDetector(
  model: GibberishModel,
): (text: string) => boolean {
  const safeModel = freezeModel(model)

  return function asdfjkl(text: string): boolean {
    return (
      computeAverageTransitionProbability(text, safeModel.matrix) <=
      safeModel.threshold
    )
  }
}
