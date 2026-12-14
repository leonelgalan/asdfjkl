export interface GibberishModel {
  readonly matrix: readonly (readonly number[])[]
  readonly threshold: number
}

export declare const model: GibberishModel

export declare function averageTransitionProbability(
  text: string,
  probabilityMatrix?: readonly (readonly number[])[],
): number

export declare function createDetector(
  model: GibberishModel,
): (text: string) => boolean

export declare function isGibberish(text: string): boolean

export default function asdfjkl(text: string): boolean
