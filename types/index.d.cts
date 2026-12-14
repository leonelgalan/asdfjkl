declare namespace asdfjkl {
  export interface GibberishModel {
    readonly matrix: readonly (readonly number[])[]
    readonly threshold: number
  }

  export const model: GibberishModel

  export function averageTransitionProbability(
    text: string,
    probabilityMatrix?: readonly (readonly number[])[],
  ): number

  export function createDetector(
    model: GibberishModel,
  ): (text: string) => boolean

  export function isGibberish(text: string): boolean

  export { asdfjkl as default }
}

declare function asdfjkl(text: string): boolean

export = asdfjkl
