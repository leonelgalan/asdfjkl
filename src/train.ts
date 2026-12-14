import {
  ACCEPTED_CHARS,
  CHAR_POS,
  computeAverageTransitionProbability,
  type GibberishModel,
  normalize,
} from './core.ts'

// Laplace smoothing prior per bigram cell to avoid log(0) on unseen transitions.
const SMOOTHING_PRIOR = 10

export interface TrainModelOptions {
  corpus: string | readonly string[]
  good: string | readonly string[]
  bad: string | readonly string[]
}

function toNonEmptyLines(input: unknown, fieldName: string): string[] {
  let raw: readonly unknown[]
  if (typeof input === 'string') {
    raw = input.split(/\r?\n/)
  } else if (Array.isArray(input)) {
    raw = input
  } else {
    throw new TypeError(
      `Expected "${fieldName}" to be a string or an array of strings`,
    )
  }

  const lines: string[] = []
  for (const line of raw) {
    if (typeof line !== 'string') {
      throw new TypeError(
        `Expected every entry in "${fieldName}" to be a string`,
      )
    }
    if (line.length > 0) {
      lines.push(line)
    }
  }
  return lines
}

export function trainModel(options: TrainModelOptions): GibberishModel {
  if (!options || typeof options !== 'object') {
    throw new TypeError('Expected options object with { corpus, good, bad }')
  }

  const corpusLines = toNonEmptyLines(options.corpus, 'corpus')
  const goodLines = toNonEmptyLines(options.good, 'good')
  const badLines = toNonEmptyLines(options.bad, 'bad')

  if (corpusLines.length === 0) {
    throw new Error('Training corpus must contain at least one non-empty line')
  }
  if (goodLines.length === 0) {
    throw new Error(
      'Good calibration samples must contain at least one non-empty line',
    )
  }
  if (badLines.length === 0) {
    throw new Error(
      'Bad calibration samples must contain at least one non-empty line',
    )
  }

  const size = ACCEPTED_CHARS.length
  const matrix: number[][] = Array.from({ length: size }, () =>
    Array<number>(size).fill(SMOOTHING_PRIOR),
  )

  for (const line of corpusLines) {
    const filtered = normalize(line)
    for (let i = 0; i < filtered.length - 1; i++) {
      matrix[CHAR_POS[filtered[i]]][CHAR_POS[filtered[i + 1]]] += 1
    }
  }

  for (let i = 0; i < size; i++) {
    const row = matrix[i]
    let rowSum = 0
    for (let j = 0; j < size; j++) {
      rowSum += row[j]
    }
    for (let j = 0; j < size; j++) {
      const value = Math.log(row[j] / rowSum)
      if (!Number.isFinite(value)) {
        throw new Error(`Non-finite log probability at [${i}][${j}]`)
      }
      row[j] = value
    }
  }

  let minGood = Number.POSITIVE_INFINITY
  for (const line of goodLines) {
    const score = computeAverageTransitionProbability(line, matrix)
    if (score < minGood) minGood = score
  }

  let maxBad = Number.NEGATIVE_INFINITY
  for (const line of badLines) {
    const score = computeAverageTransitionProbability(line, matrix)
    if (score > maxBad) maxBad = score
  }

  if (!Number.isFinite(minGood) || !Number.isFinite(maxBad)) {
    throw new Error('Calibration produced non-finite scores')
  }

  if (minGood <= maxBad) {
    throw new Error(
      `Calibration samples overlap: min(good)=${minGood} must be greater than max(bad)=${maxBad}`,
    )
  }

  const threshold = (minGood + maxBad) / 2
  return { matrix, threshold }
}
