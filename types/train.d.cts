import type { GibberishModel } from './index.d.cts'

export interface TrainModelOptions {
  corpus: string | readonly string[]
  good: string | readonly string[]
  bad: string | readonly string[]
}

export declare function trainModel(options: TrainModelOptions): GibberishModel
