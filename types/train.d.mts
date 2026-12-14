import type { GibberishModel } from './index.d.mts'

export interface TrainModelOptions {
  corpus: string | readonly string[]
  good: string | readonly string[]
  bad: string | readonly string[]
}

export declare function trainModel(options: TrainModelOptions): GibberishModel
