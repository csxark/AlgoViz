
export type SearchAlgorithm = 'binary' | 'lower_bound' | 'upper_bound' | 'jump' | 'linear';

export interface SearchStep {
  low: number;
  high: number;
  mid: number | null;
  message: string;
  found: boolean;
  notFound: boolean;
  comparisons?: number;
}

export interface ArrayElement {
  id: string;
  value: number;
}
